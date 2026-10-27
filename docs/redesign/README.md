# UBT SQUAD — BLANK redesign

Branch: `redesign/squad-signal` · base: `main` @ `a260324` · date: 2026-10-27

This document records the creative direction, the research behind it, what was
implemented, how it was measured, and what is still open. Earlier work in
`docs/UBT_SQUAD_DESIGN_REBIRTH.md` (PR #47, direction "ORTA") was read as history;
this branch takes a different direction but keeps that audit's honesty rules.

## 1. Creative direction: BLANK — the night answer sheet

Every UNT candidate knows one object intimately: the answer sheet (бланк).
Rows of numbered questions, five bubbles per row, scanner registration squares
in the corners, and the moment a pencil fills a bubble. BLANK builds the whole
product around that object instead of around a generic "learning dashboard".

| Element | Decision | Why |
|---|---|---|
| Ground | Ink-black night paper `#0B0D0A` with a 24px graph-paper dot grid | Students study late on cheap phones; dark saves OLED power and keeps every legacy dark screen legible |
| Signal | Highlighter palette: lime `#D6F53B` (primary), pink `#FF74B1` (SQUAD), cyan `#63D8EA`, orange `#FF9B50`, mint, coral | Highlighters are how students mark what matters; one loud colour per role instead of gradients |
| Motif 1 — bubbles | Navigation, progress, mission state and the logo are answer bubbles. A bubble is filled **only** when there is a real state behind it | Makes "progress" literal and stops decorative fake progress |
| Motif 2 — boxed digits | Streak and XP appear in exam-sheet ID boxes | Real numbers, shown as they are: 0 stays 0 |
| Motif 3 — registration squares | Black squares in sheet corners (landing demo sheet) | The scanner marks every student has seen; ownable, costs nothing |
| Paper inversion | The demo question is printed on light paper on a dark desk | One reading surface with maximum contrast, the rest of the UI recedes |
| Type | Unbounded (display, numbers) + Manrope (text), both local, OFL, Kazakh Cyrillic covered | No network fonts; strong wide display face for KK headlines |
| Voice | «Түсін. Белгіле. Бірге.» / «Пойми. Отметь. Вместе.» — understand, mark, together | Three imperative words read like a sheet instruction |
| Motion | One highlighter sweep on the hero word; bubbles fill with a 260ms press; CSS scroll-driven `view()` reveals and SQUAD-art marks as progressive enhancement; no idle loops | Movement confirms an action; content is visible without JS animation support and under reduced motion |

What it deliberately is not: no cosmic gradients, no glassmorphism, no glow orbs,
no 3D runtime, no mascot, no invented social proof.

## 2. Research log (pages actually opened, 2026-10-26/27)

| Reference | Observed | Taken / rejected |
|---|---|---|
| brilliant.org | Off-white page, serif display with italic emphasis, single saturated CTA with a chunky bottom shadow, content revealed on scroll (large blank areas while scrolling fast) | Took the tactile pressed button (3px bottom shadow). Rejected hiding content until scroll: our reveals start at 30% opacity |
| blog.duolingo.com/core-tabs-redesign | Four explored directions (punchy, soft, modular, flat); tiered headers; fewer type styles; whitespace instead of containers | Adopted: one header system for all tabs, minimal type styles, rows instead of boxes |
| ncase.me | Hand-drawn, playful, plain index of "shtuff you can play/read/watch" | Plain lists can carry personality; landing index is a list, not cards |
| pudding.cool | Numbered issues (#226), dates, colour-blocked thumbnails | Numbered rows (01–06) in the landing index and subject lines |
| are.na | Black, almost text-only, lettered list (a. b. c.) explaining the product | Confidence of a text-first explanation |
| cosmos.so | Light, centred search, one black CTA | Not applicable beyond restraint |
| archives.surfersjournal.com | Mint field, single cover, huge year and issue numerals in corners | Big corner numerals → display numerals in the index and boxed digits |
| polypad.amplify.com | Bright manipulatives, colour-coded maths objects | Direct manipulation stays (percent lab, answer sheet) |
| themonolithproject.net, lusion.co, atmos.leeroy.ca, bruno-simon.com, storytelling.noomoagency.com, itomdev.com | All gate content behind a WebGL load or a percentage preloader (Lusion "013", itomdev "85%"); Noomo: "If it doesn't help tell the story, it's not needed"; itomdev: "mechanics first… 60fps on mobile" | Rejected loaders and WebGL for a study tool on budget phones; kept Noomo's rule and itomdev's mechanics-first stance |
| artsexperiments.withgoogle.com/meroe | Bilingual title lockup, explicit "Pause silent looping video", audio alternative | KK/RU switch is first-class; reduced-motion and pause respected |
| Blob Opera (Arts & Culture) | Immediate response to direct manipulation | Answer sheet reacts on tap, no instructions needed |
| awwwards.com education, siteinspire.com, dribbble education dashboards | Dribbble results are interchangeable light bento grids with bar charts and avatars | The anti-reference for the dashboard |
| PP Neue Montreal (Pangram Pangram) | Commercial licence from $40, free only to try | Not shippable here; stayed with OFL Manrope/Unbounded already in the repo |
| Codrops: Eduard Bodak animations (2025-07-29) | Scroll progress exposed as a 0..1 CSS variable "alone can animate a lot with just CSS" | Same idea with native `animation-timeline: view()` and no library |
| Codrops: CSS scroll-driven animations (2024-01-17) | `scroll()`/`view()`, `animation-range`, wrap in `prefers-reduced-motion: no-preference` and `@supports` | Exactly how `.b-rise` and the SQUAD art are built |
| fade.run | "This deployment is temporarily paused" | Could not be reviewed |

The `ui-ux-pro-max` design-system query returned a generic "Swiss / Nunito + DM Sans
from Google Fonts" system; its checklist (contrast, focus, 44px targets, reduced
motion, no emoji icons) was applied, its fonts were not (network fonts, weak
Kazakh coverage verification).

## 3. What changed

**Foundation** — `src/design/blank.css`, `src/design/fonts.css`, `src/index.css`
- Tokens (`--b-*`), motifs (`.b-bubble`, `.b-hl`, `.b-reg`, `.b-btn`, `.b-kicker`, `.b-rise`), focus ring, reduced-motion rule.
- The ~100 legacy feature components use dark Tailwind utilities. Instead of rewriting
  them, Tailwind's own theme variables are re-pointed in `@theme`: amber/yellow/lime → signal,
  indigo/blue/sky/cyan → cyan, purple/violet/pink/fuchsia → pink, emerald/green/teal → mint,
  rose/red → coral, slate/gray/zinc/neutral/stone → warm graphite (same lightness steps,
  so existing contrast pairs hold). Radii tightened. `slate-750/850` (used 210× but never
  defined) now exist.
- Backdrop blur and decorative `blur-2xl/3xl` glow orbs are neutralised globally.
- Local fonts for the whole app; Google Fonts request removed; Telegram script `defer`.
- `body { overflow-x: clip }` replaces `html, body { overflow-x: hidden }`, which made
  `body` a scroll container and silently broke every sticky header.

**Shell** — `src/components/shell/*`, `Navbar.tsx`, `Sidebar.tsx`, `App.tsx`
- Desktop rail with grouped navigation (every previous destination kept), bubble active state.
- Top bar: group name, invite code copy, real days-to-UNT / streak / XP only when signed in,
  account menu (profile, edit, squad, founder verification, status, language, logout).
- Mobile: 5-item tab bar and a `<dialog>` menu sheet (modal, focus moves in, Escape closes,
  focus returns to the trigger).
- KK/RU shell labels, shared with the landing preference (`ubt_landing_language`).
- Every tab is a lazy chunk with one Suspense boundary.

**Landing** — `src/components/landing/*`
- Hero «Түсін. Белгіле. Бірге.» with a printed demo answer sheet: three real questions
  (maths, history, physics), tap a bubble, check, explanation; it states on the sheet that
  nothing is saved.
- Honest index of six existing features, percent lab (kept from the previous demo),
  PROJECT ZERO story art, SQUAD band with an illustrative three-colour sheet, authored
  courses (no prices: access terms are shown in-product), FAQ, final CTA.
- Removed: sample charts and fake score histories (68 → 86 balls), course carousel.

**Signed-in home** — `StudyDashboard.tsx`, `DashboardHome.tsx`, `dashboard.css`
- "Today's sheet": date, greeting, boxed streak/XP, today's questions vs target, daily
  mission; subjects as numbered sheet lines; boss of the day; tools index; SQUAD side rail
  with the real invite code and member count; authored courses.

**Honesty fixes**
- `streak || 1` and `xp || 750` fabrications removed.
- Plan/retry buttons render only if AppContext provides the handler (it currently does not).
- Mistake bank: static `teamWeakTopics` were presented as "analysis of your squad's
  mistakes" with "6 адам" counts; now "suggested review topics", no counts.
- Navigation no longer shows "HOT"/"ЖАҢА" badges, prices or a chat "unread" count that
  was really the total number of messages.

## 4. Budgets and measurements

Lab only (Lighthouse 12.6.0 in headless Edge, local `vite preview` production builds,
default mobile = simulated slow 4G + 4× CPU). Not field data.

| Metric | Budget | `main` | this branch |
|---|---|---|---|
| Entry JS (gzip) | ≤ 480 kB | 1,301.8 kB | **464.8 kB** |
| Entry CSS (gzip) | ≤ 36 kB | 33.2 kB | 32.1 kB (+3.9 kB landing chunk, lazy) |
| Landing transfer, mobile run | ≤ 1,000 KiB | 1,809 KiB | **962 KiB** |
| Landing LCP, mobile (median of 3) | ≤ 2.5 s goal | 10.49 s | **5.41 s** — goal not met |
| Landing FCP, mobile (median of 3) | — | 10.16 s | 4.48 s |
| Landing TBT, mobile (median of 3) | ≤ 200 ms | 1 ms | 38 ms |
| Landing CLS | ≤ 0.1 | 0.000 | 0.001 |
| Landing Lighthouse perf, mobile | — | 56 | 68–69 |
| Landing Lighthouse perf / LCP, desktop | — | 78 / 2.13 s | **96 / 1.26 s** |
| Lighthouse accessibility, landing | 100 | 96 (mobile), 92 (desktop) | **100** |
| Accessibility (dev, signed-out shell preview) | ≥ 95 | — | dashboard 100, courses 100, history 100, team 98, study room 98 |
| Fonts | ≤ 140 kB, local only | Google Fonts (2 families) + local | local only; KK text pulls Manrope cyrillic(+ext) and Unbounded cyrillic(+ext)+latin |
| Idle animation loops on study screens | 0 | — | 0 added |

Why mobile LCP is still 5.4 s: the page is a client-rendered SPA; nothing paints until the
entry chunk (Firebase Auth + Firestore ≈ 1.7 MB of source, plus question banks reached
through `AppContext`) downloads and runs. Getting under 2.5 s needs either a prerendered
landing or deferring Firestore until after first paint — both touch `AppContext`
bootstrapping and were out of scope for a presentation change.

Remaining accessibility findings are legacy markup: `heading-order` in Team and Study Room.

## 5. Validation

| Check | `main` (baseline) | this branch |
|---|---|---|
| `npm run build` | passes | passes |
| `npm run lint` (`tsc --noEmit`) | **fails: 958 errors** (pre-existing) | fails: 944 errors — none in new or rewritten files |
| `tsx --test tests/audited-batches.test.ts tests/reviewed-content.test.ts` | 8/8 pass | 8/8 pass |
| Other `test:*` scripts | reference 40 test files that do not exist in the repo | unchanged |
| `npm install` | fails with an esbuild peer conflict (`bun.lock` is the real lockfile) | used `--legacy-peer-deps --no-package-lock`; no lockfile changes committed |

Browser checks (Vite dev, built-in browser at 375×812 and headless Edge at 1440×900):
landing KK/RU, demo sheet, percent lab, auth dialog, mobile landing menu, signed-out
shell for dashboard, courses, history, mistakes, team, chat, study room, Ali course, Story,
Worlds; mobile tab bar and menu sheet; no horizontal overflow at 375px on landing and home.
Signed-in flows against production Firebase were **not** exercised (no test account was
created on production).

## 6. Pre-existing defects (found, not introduced)

1. `openStudyOnboarding`, `closeStudyOnboarding`, `studyOnboardingOpen`, `studyProfileReady`,
   `reloadStudy` are used by `StudyOnboarding`/`UserProfileModal`/the dashboard but are not
   provided by `AppContext`; the "set up plan" flow cannot open. `usePersonalStudy` keeps the
   profile in memory only (also noted in PR #47).
2. `checkAliCourseAccess` / `checkDjtCourseAccess` return `hasAccess: true` for any signed-in user.
3. The default group (`KOKTUMA-26`, `currentXp: 42350`, 120 days) is shown before a real group
   loads; registration pre-fills that invite code for every new user.
4. `MistakeRecord` type lacks `resolved` (runtime uses it); `FriendStatus` lacks `resting`.
5. `html, body { overflow-x: hidden }` broke sticky headers — **fixed** here.
6. Curator widget covered the mobile tab bar between 640–1023px and the chat composer — **fixed**.
7. Chat badge counted all messages as unread — badge removed.
8. `slate-750` / `slate-850` utilities produced no CSS — **fixed** by defining them.
9. 958 TypeScript errors and 40 missing test files (see §5).

## 7. Known limitations

- Feature screens beyond landing, shell, home and auth are re-themed through the palette
  rather than individually re-composed; some keep legacy emoji icons and card layouts.
- Story / Chronicle / English scenes, the Study Room call UI and FLOW were intentionally
  not re-composed (authored scenes and WebRTC lifecycle); they inherit palette and fonts.
- Mobile LCP budget not met (see §4).
- `?shell-preview=<tab>` is a dev-only QA switch (`import.meta.env.DEV`), stripped from production builds.

## 8. Screens

`docs/redesign/screens/`: `before-landing-1440.png`, `landing-1440.png`,
`landing-mobile-375.jpg`, `landing-index-mobile-375.jpg`, `dashboard-1440.png`,
`dashboard-mobile-375-ru.jpg`, `menu-sheet-mobile-375.jpg`, `courses-1440.png`,
`mistakes-1440.png`, `study-room-1440.png`.
