# UBT SQUAD — ДӘПТЕР redesign (v2)

Branch `redesign/daptar-v2` · base `main` @ `1c092a9` (PR #49 "BLANK" merged) · 2026-10-27

v1 ("BLANK", PR #49) introduced the answer-sheet system, the new shell, route
splitting and honesty fixes. Feedback on it: in AI Studio the page rendered as
unstyled text, and the look was not bold or creative enough. v2 keeps every v1
structural and honesty fix and replaces the visual language.

## 1. Why AI Studio showed bare text

v1 loaded fonts and design tokens through `@import` chains inside `src/index.css`.
The AI Studio copy of the project is not an exact mirror of GitHub (its agent
reported re-pointing a stale `landing-fonts.css` import), and when those imports
fail none of the `--b-*` tokens exist, so every `font:`/`background:` declaration
that uses them is dropped. In v2:

- `src/main.tsx` imports the design layer directly (`design/fonts.css`,
  `design/system.css`, `design/legacy.css`, `styles/knowledgeWorlds.css`);
  `index.css` holds only `@import "tailwindcss"` and the `@theme` block.
- To get v2 into AI Studio, re-import or re-sync the project from GitHub
  `main` after this branch is merged (all new files under `src/design/` must be
  present) rather than letting the AI Studio agent patch imports.

## 2. Creative direction: ДӘПТЕР — the squad's doodled exam notebook

The answer sheet from v1 is now the notebook a whole squad has drawn in.

| Element | Decision | Source of the idea (opened 2026-10-27) |
|---|---|---|
| Doodles | Hand-drawn circles, underlines, boxes, arrows, stars and handwritten margin notes that draw themselves when they enter the viewport | aniko.ai hero (scribbled scores, arrows, "LEVEL UP") |
| Highlighters | Words set on solid pink / green / yellow blocks with ink outlines | aniko.ai ("SAT" pink, "guaranteed" green) |
| Stickers | Cream cards with 2.5px ink outlines, a black corner tab and hard coloured offset shadows; slight tilt | Hanuman and Super Hello images from the brief |
| Chunky buttons | Pill, ink outline, offset shadow that presses flat on click | Super Hello |
| Strips | Marquee tickers ("ТҮСІН ✦ БЕЛГІЛЕ ✦ БІРГЕ …") and a checkerboard finish line | tinaaeng.ru marquee, Hanuman checker |
| Cinematic chapters | Pinned full-screen stage that changes chapter on scroll; giant disk ("bubble sun"), two-tone title, HUD corners, progress line, scroll cue | cinematic-web-experience.vercel.app ("Golden / Blue Hour…") |
| Giant word | "SQUAD" in huge display type with the real registration avatars sitting on it | humankind image from the brief |
| Wavy band | Percent lab on a pink band with wavy edges | Super Hello |
| Bubbles | Still the unit of progress; filled only for real states | v1 |

Type: Unbounded 700 (display), Manrope (text), Caveat 700 (handwritten notes;
OFL, Kazakh Cyrillic covered, loaded on idle). Palette: charcoal `#121212`,
cream `#F7F2E8`, yellow `#FFE14D`, pink `#FF7AC6`, green `#5EE38F`,
blue `#7CB7FF`, orange `#FF8A3D`.

21st.dev: searched for scroll-pinned storytelling, doodle/annotation and
marquee components; the "Annotated Text" component (iamtoribryan) was
retrieved and its seeded hand-drawn mark technique was re-implemented in
`src/design/Doodle.tsx` without `cva`, `motion` or shadcn dependencies.
`ui-ux-pro-max` checklist (contrast, 44px targets, focus, reduced motion) applied.

## 3. What changed in v2

- `src/design/system.css` — tokens, stickers, chunky buttons, highlighters,
  bubbles, marquee, checker, doodle styles, reveal animations (transform only,
  never hidden content), reduced-motion rule.
- `src/design/Doodle.tsx` — `Annot` (hand-drawn mark on a word), `Doodle`
  (arrows, sparks, star, burst, crown, squiggle), `Marquee` (pauses off screen).
- `src/design/legacy.css` — bridge for the ~100 legacy screens: display-face
  page titles, page header cards as stickers with coloured offset shadows,
  inked chunky primary buttons, flat highlighter fills instead of gradients.
- `src/index.css` — palette remap to the highlighter set (generated).
- Landing (`components/landing/*`): hero with highlighter blocks + doodle notes
  + the demo answer sheet; yellow marquee; `ScrollChapters` (history, maths,
  physics story, SQUAD); three steps with interface examples; colour sticker
  index; pink percent-lab band; giant SQUAD word; ink marquee; authored-course
  stickers; FAQ stickers; checkerboard final.
- Home and shell: sticker stat cards, subject sticker lines, boss band, tool
  tiles, SQUAD/author stickers, yellow sticker active states, handwritten motto.
- Auth dialog: centred (Tailwind preflight had removed native `<dialog>`
  centring), scrollable on short screens, sticker rim.

## 4. Performance (measured)

Lighthouse 12.6.0, headless Edge, local `vite preview` production builds of
`main` (a260324, pre-redesign) and this branch. Lab data, not field data.

**Applied throttling (`--throttling-method=devtools`, mobile, 3 runs):**

| Landing | main | v2 |
|---|---|---|
| FCP | 10.8–11.4 s | **1.12–1.14 s** |
| LCP | 13.0–13.1 s | **2.47–2.51 s** |
| TBT | 380–821 ms | 631–760 ms |
| TTI | 12.9–13.7 s | 8.1–8.8 s |
| CLS | 0 | 0 |

**Simulated throttling (Lighthouse default, mobile, median of 3):** main FCP 10.16 s /
LCP 10.49 s / perf 56 / a11y 96 → v2 FCP 3.85 s / LCP 4.38 s / perf 71 / a11y 100.
Simulation charges the 465 kB app bundle to first paint because it starts
downloading before it; observed (unthrottled) FCP/LCP is 175 ms.

**Desktop (simulated):** main perf 76, LCP 2.26 s, a11y 92 → v2 perf 99, LCP 0.83 s, a11y 100.

How: static first paint of the hero in `index.html` (guests only; signed-in
visitors see a neutral splash, decided by a UI-only `ubt_auth_hint` flag),
critical `@font-face` inlined with `font-display: block` so the static and
React paints are identical (no second LCP, CLS 0), entry CSS preloaded instead
of render-blocking (React mounts after it applies), `content-visibility: auto`
for sections below the fold, marquees paused off screen, chapter photos loaded
only near the section, Caveat loaded on idle. Main-thread work on the landing
dropped from ~24 s to ~4.3 s (simulated trace) after these changes.

Bundle: entry JS 465.1 kB gzip (v1: 464.9; pre-redesign main: 1,301.8), entry
CSS 33.8 kB gzip, landing chunk 13.8 kB gzip + 5.6 kB CSS.

## 5. Accessibility

Lighthouse accessibility 100 on the landing (mobile and desktop). Doodles are
`aria-hidden`; the scroll chapters expose an ordered list of all chapters to
screen readers and mark inactive visual layers `inert`; marquees have a text
label; all motion stops under `prefers-reduced-motion`; reveal animations only
translate/scale, so content is never hidden. Remaining legacy findings (v1):
`heading-order` in Team and Study Room.

## 6. Validation

| Check | Result |
|---|---|
| `npm run build` | passes |
| `tsc --noEmit` | 944 errors at merge, one of them introduced by v2 in `src/main.tsx` (fixed in the audit below; now 941, all pre-existing) |
| Existing tests (`audited-batches`, `reviewed-content`) | 8/8 pass |
| Browser | puppeteer-core + Edge at 1440×900 and 390×844 (mobile emulation): landing at every section and chapter, sign-in/sign-up dialog, home, courses, history, mistakes, study room, Mock UNT, Ali course; 0 px horizontal overflow at both sizes |
| Not tested | signed-in flows against production Firebase (no test account was created on production) |

## 7. Pre-existing defects (unchanged from v1 record)

1. `openStudyOnboarding`, `closeStudyOnboarding`, `studyOnboardingOpen`, `studyProfileReady`, `reloadStudy` are not provided by `AppContext`; plan buttons are hidden instead of being dead controls.
2. `checkAliCourseAccess` / `checkDjtCourseAccess` grant access to any signed-in user.
3. Default group `KOKTUMA-26` (120 days, `currentXp: 42350`) shows before a real group loads; registration pre-fills that invite code.
4. `MistakeRecord` lacks `resolved`; `FriendStatus` lacks `resting`.
5. 40 test files referenced by `package.json` do not exist.

## 8. Known limitations

- Legacy feature screens get the sticker language through `legacy.css` and the
  palette, not individual re-composition; some keep emoji icons.
- Story scenes, Study Room call UI and FLOW keep their own composition.
- Emoji avatars render with the platform's emoji font.
- A first-time signed-in visit on a new device shows the static guest hero for
  the moment before the app boots (the hint is set after the first sign-in).
- Applied-throttling TBT on mobile (~700 ms) is dominated by Firebase in the entry bundle.

## 9. Screens

`docs/redesign/screens/v2/` (WebP): `landing-1440-01…11`, `landing-390-01…06`,
`home-1440-01…02`, `home-390-01…02`, `courses-1440`, `history-1440`,
`mistakes-1440`, `study-1440`, `mock_unt-1440`, `ali_course-1440`, `auth-1440`.
v1 screens remain in `docs/redesign/screens/`.

## 10. Reliability audit (2026-10-27, branch `fix/redesign-audit`)

Environment: Claude Code on a local clone of `azynx/ubt-squad`; local tree was
identical to GitHub `main` @ `3148e51` (only an untracked `.claude/` launch
config). AI Studio's workspace was not accessible from here.

**Root cause of the AI Studio failures.** GitHub `main` is complete. The AI
Studio workspace received modified files (e.g. `PublicLanding.tsx`,
`StudyDashboard.tsx` now importing `../../design/Doodle`) but not the files the
redesign added, so Vite failed to resolve `src/design/Doodle.tsx` and the
design CSS. Its agent then wrote its own `Doodle.tsx`, which removes the error
but not the cause: `system.css`, `legacy.css`, fonts and the other new files
are still absent, so pages render unstyled. Remedy: bring the workspace back
to GitHub `main` (Settings → GitHub pull, choosing the GitHub side in conflicts,
or a fresh "Import from GitHub"); then run `npm run check:imports`.

**Findings and fixes**

| Finding | Class | Fix |
|---|---|---|
| `src/main.tsx` TS2339 `addEventListener` on `never` (idle font loader narrowed `window`) | introduced by v2 | proper feature check for `requestIdleCallback` |
| FLOW tab crashed: `bossCandidates.map is not a function` | pre-existing (`flowService.findEligibleBossQuestions` was an async stub used synchronously; unchanged since `a260324`) | stub made synchronous with the signature its caller uses |
| `favicon.ico` 404 on every page | pre-existing | brand favicon `public/favicon.svg` |
| `src/features/mathVisuals` imports `TriangleDiagram`, `UnitCircle`, `VectorDiagram`, `demoSpecs` that do not exist | pre-existing, module unused by the app | left as is, listed as known in the checker |
| No case mismatches, no missing redesign files, no missing `/public` assets (1,176 references in 453 files) | — | `npm run check:imports` added to catch this in any workspace |

**Results after the audit**

- TypeScript: 941 errors, 0 introduced since the pre-redesign base (`a260324`: 958).
- `npm run build`: passes.
- Tests: 8/8 pass.
- Runtime, dev server (`server.ts` + Vite): landing, `/learn/math_literacy` and
  all 26 app sections at 1440 and 390 px — no page errors, no failed module
  loads, tokens/Tailwind/Manrope loaded, React mounted, 0 px overflow (one run
  saw a third-party `telegram.org` request aborted; it loaded in every other run).
- Runtime, production build: landing and learn route at both sizes — 0 issues.

## 11. ҰБТ АРЕНА — tests and quizzes (branch `feat/quiz-arena`)

One quiz layer for every "answer these questions" surface, in the ДӘПТЕР
language: a quiz-show stage on the night page.

- **Kit** — `src/design/quiz/quiz.css` + `QuizKit.tsx`: cream question plate
  with a "?" tab, answer plates with coloured letter keys (A yellow, B pink,
  C green, D blue, E orange), answer-sheet bubble track, result ring, review
  rows, keyboard play (1–6 / A–F by physical key, Enter, ←/→), scroll lock and
  a body portal (page wrappers create stacking contexts under the tab bar).
- **Practice player** — `src/components/quiz/QuizArena.tsx`, behind the
  unchanged `QuizModal` API: arcade intro ("Дайынсың ба?"), combo streak,
  lifelines (50/50 — 1, or 2 from 8 questions; "Кейін" moves a question to the
  end once), feedback stamp + "Неге?" explanation, discussion / send to a
  friend after answering, results board (accuracy ring, best combo, XP, time,
  per-question review) and "retry the wrong ones".
- **Also restyled** — adaptive review, mock ҰБТ player (sticky HUD with a
  countdown ring, subject tabs, ҰБТ answer sheet with bubbles and flags,
  bottom-sheet on phones) and results, lesson-engine single/multiple choice,
  Ali and Alinur course quizzes, micro-lessons, friend battle, story choices,
  Hot Seat and "Who knows". Study-room games and FLOW keep their own design.

**Defects fixed on the way**

| Finding | Fix |
|---|---|
| Practice quiz never showed results: the last "Next" closed the modal | results board is the end of every run; `onFinish` fires once |
| `answerQuestion` compared only `correctAnswerId`; bank questions carry `correctAnswer`, so right answers were scored wrong and sent to the mistake bank | compares `correctAnswerId ?? correctAnswer`, case-insensitive |
| Unknown `difficulty` crashed the quiz header | label map with fallback |
| Mock ҰБТ could not start: `assembleExamVariant` stub took different arguments than its callers | assembles sections from the bank (profile pair applied), names the variant by its real size, notes shortfalls |
| Mock ҰБТ could not finish: `finishExamAttempt` was called with the wrong arguments; the timeout path also submitted the initial, empty answers | correct call; countdown reads answers through refs; per-subject scores and weak topics computed from the answers; attempt saved to local history |
| Mock ҰБТ time limit was 4 h for any size | same pace as the real exam (240 min / 120 questions), scaled |
| Adaptive review showed invented counts and a "+50 XP" toast that awarded nothing | real counts per group, toast removed |
| "Түсінбедім" showed an alert claiming the squad would see it | opens the discussion with the comment pre-filled |

Validation: TypeScript 894 errors (main 941), none new by file+message;
`vite build` passes; tests 8/8; `check:imports` OK. Browser (dev server):
adaptive review end-to-end at 800 and 375 px (keyboard pick + Enter, 50/50,
"Кейін", results, retry-wrong), mock ҰБТ start → answer → mark → finish →
results at 375 and 1280 px, 0 px horizontal overflow.